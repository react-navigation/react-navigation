package org.reactnavigation

import android.graphics.Matrix
import android.view.View
import android.widget.HorizontalScrollView
import androidx.core.graphics.Insets
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.uimanager.PixelUtil
import java.lang.reflect.Method
import kotlin.math.max

internal data class WindowInsetsPixels(
  val top: Float,
  val bottom: Float,
  val left: Float,
  val right: Float
) {
  fun flipped(horizontal: Boolean, vertical: Boolean): WindowInsetsPixels {
    return WindowInsetsPixels(
      top = if (vertical) bottom else top,
      bottom = if (vertical) top else bottom,
      left = if (horizontal) right else left,
      right = if (horizontal) left else right
    )
  }

  fun max(other: WindowInsetsPixels): WindowInsetsPixels {
    return WindowInsetsPixels(
      top = max(top, other.top),
      bottom = max(bottom, other.bottom),
      left = max(left, other.left),
      right = max(right, other.right)
    )
  }
}

internal data class MeasuredInsets(
  val overlap: WindowInsetsPixels,
  val full: WindowInsetsPixels
)

private class ScreensSafeAreaProvider(val type: Class<*>) {
  val getInterfaceInsets: Method = type.getMethod("getInterfaceInsets")
  val getTop: Method = getInterfaceInsets.returnType.getMethod("getTop")
  val getBottom: Method = getInterfaceInsets.returnType.getMethod("getBottom")
  val getLeft: Method = getInterfaceInsets.returnType.getMethod("getLeft")
  val getRight: Method = getInterfaceInsets.returnType.getMethod("getRight")
}

private val screensSafeAreaProvider = try {
  ScreensSafeAreaProvider(Class.forName("com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider"))
} catch (e: ClassNotFoundException) {
  null
}

private val matrixValues = FloatArray(9)

internal fun measureInsets(
  view: View,
  windowInsets: WindowInsetsCompat,
  imeInsets: WindowInsetsCompat,
  typeMask: Int,
  includesCustom: Boolean,
  ignoreVisibility: Boolean
): MeasuredInsets {
  var host = view
  var x = 0
  var y = 0
  var isFlippedX = false
  var isFlippedY = false
  var overlap = WindowInsetsPixels(0f, 0f, 0f, 0f)
  var full = overlap

  fun addInsets(insets: WindowInsetsPixels) {
    val top = insets.top - max(0, y)
    val bottom = insets.bottom - max(0, host.height - y - view.height)
    val left = insets.left - max(0, x)
    val right = insets.right - max(0, host.width - x - view.width)

    overlap = overlap.max(WindowInsetsPixels(top, bottom, left, right).flipped(isFlippedX, isFlippedY))
    full = full.max(insets.flipped(isFlippedX, isFlippedY))
  }

  while (true) {
    val provider = host as? OverlayInsetsProvider

    if (includesCustom && provider != null) {
      val isRTL = provider.layoutDirection == View.LAYOUT_DIRECTION_RTL

      addInsets(
        WindowInsetsPixels(
          top = PixelUtil.toPixelFromDIP(provider.insetTop),
          bottom = PixelUtil.toPixelFromDIP(provider.insetBottom),
          left = PixelUtil.toPixelFromDIP(if (isRTL) provider.insetEnd else provider.insetStart),
          right = PixelUtil.toPixelFromDIP(if (isRTL) provider.insetStart else provider.insetEnd)
        )
      )
    }

    if (includesCustom && screensSafeAreaProvider?.type?.isInstance(host) == true) {
      val insets = screensSafeAreaProvider.getInterfaceInsets.invoke(host)

      addInsets(
        WindowInsetsPixels(
          top = screensSafeAreaProvider.getTop.invoke(insets) as Float,
          bottom = screensSafeAreaProvider.getBottom.invoke(insets) as Float,
          left = screensSafeAreaProvider.getLeft.invoke(insets) as Float,
          right = screensSafeAreaProvider.getRight.invoke(insets) as Float
        )
      )
    }

    val parent = host.parent as? View ?: break

    host.matrix.getValues(matrixValues)

    // We ignore transforms used for animations, but RTL scroll views and inverted lists use negative scales
    // So we mirror the position within the flipped view to get where the content is on the screen
    if (matrixValues[Matrix.MSCALE_X] < 0) {
      x = host.width - x - view.width
      isFlippedX = !isFlippedX
    }

    if (matrixValues[Matrix.MSCALE_Y] < 0) {
      y = host.height - y - view.height
      isFlippedY = !isFlippedY
    }

    x += host.left
    y += host.top

    if (parent is HorizontalScrollView && host.layoutDirection == View.LAYOUT_DIRECTION_RTL) {
      // We use the offset before any scrolling to avoid changing insets during scroll
      // In RTL, we start at the right edge of the content rather than the left edge
      x -= max(0, host.width - parent.width)
    }

    host = parent
  }

  val imeType = WindowInsetsCompat.Type.ime()
  val visibleInsets = Insets.max(
    windowInsets.getInsets(typeMask and imeType.inv()),
    imeInsets.getInsets(typeMask and imeType)
  )

  val insets = if (ignoreVisibility) {
    // When the keyboard is hidden, including the size here would throw an error
    // So we use the visible insets for the keyboard instead
    Insets.max(
      visibleInsets,
      windowInsets.getInsetsIgnoringVisibility(typeMask and imeType.inv())
    )
  } else {
    visibleInsets
  }

  addInsets(
    WindowInsetsPixels(
      top = insets.top.toFloat(),
      bottom = insets.bottom.toFloat(),
      left = insets.left.toFloat(),
      right = insets.right.toFloat()
    )
  )

  return MeasuredInsets(overlap, full)
}
